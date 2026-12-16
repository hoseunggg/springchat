import React, { useEffect, useId, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Check, CircleAlert, X } from 'lucide-react';
import {
  createAnswer, createQuestion, deleteAnswer, deleteQuestion, loadCurrentMember, loadPage, loadQuestion,
  login, logout, modifyAnswer, modifyQuestion, signup,
} from './api.js';
import './styles.css';

const subjectLimit = 200;
const contentLimit = 255;

function getRoute() {
  const params = new URLSearchParams(window.location.search);
  const page = Number(params.get('page'));
  const question = Number(params.get('question'));

  return {
    page: Number.isInteger(page) && page > 0 && page <= 2_147_483_647 ? page : 0,
    question: Number.isInteger(question) && question > 0 && question <= 2_147_483_647 ? question : null,
  };
}

function hrefFor(page = 0, question) {
  const params = new URLSearchParams();
  if (page) params.set('page', page);
  if (question) params.set('question', question);
  const query = params.toString();
  return query ? `/?${query}` : '/';
}

function RouteLink({ href, navigate, children, ...props }) {
  function follow(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(href);
  }

  return <a href={href} onClick={follow} {...props}>{children}</a>;
}

function useRemote(load, id, revision) {
  const [snapshot, setSnapshot] = useState(null);

  useEffect(() => {
    const abort = new AbortController();

    load(id, abort.signal).then((data) => {
      if (!abort.signal.aborted) setSnapshot({ id, revision, data });
    }).catch((error) => {
      if (!abort.signal.aborted) setSnapshot({ id, revision, error });
    });

    return () => abort.abort();
  }, [load, id, revision]);

  if (snapshot?.id !== id) return null;
  return snapshot.revision === revision || snapshot.data ? snapshot : null;
}

function Header({ navigate, openComposer, membername, openAuth, signOut, signingOut }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <RouteLink className="brand" href="/" navigate={navigate} aria-label="Springchat 홈">
          <span className="brand-name">springchat</span>
        </RouteLink>
        <div className="header-actions">
          {membername ? (
            <>
              <span className="header-member" title={membername}>{membername}</span>
              <button className="button secondary" type="button" onClick={signOut} disabled={signingOut}>
                {signingOut ? '로그아웃 중' : '로그아웃'}
              </button>
            </>
          ) : (
            <button className="button secondary" type="button" onClick={openAuth} disabled={membername === null}>로그인</button>
          )}
          <button className="button primary" type="button" onClick={openComposer} disabled={membername === null}>
            질문 쓰기
          </button>
        </div>
      </div>
    </header>
  );
}

function Placeholder({ heading, children, status }) {
  return (
    <div className="placeholder" role={status}>
      <p className="placeholder-heading">{heading}</p>
      {children}
    </div>
  );
}

function Pagination({ page, total, navigate }) {
  if (total < 2) return null;

  const start = Math.max(0, Math.min(page - 2, total - 5));
  const numbers = Array.from({ length: Math.min(5, total) }, (_, i) => start + i);

  return (
    <nav className="pagination" aria-label="질문 목록 페이지">
      <button className="page-button" type="button" disabled={page === 0} onClick={() => navigate(hrefFor(page - 1))}>
        이전
      </button>
      {numbers.map((number) => (
        <RouteLink
          className="page-button"
          href={hrefFor(number)}
          navigate={navigate}
          key={number}
          aria-current={number === page ? 'page' : undefined}
          aria-label={`${number + 1}페이지`}
        >
          {number + 1}
        </RouteLink>
      ))}
      <button className="page-button" type="button" disabled={page >= total - 1} onClick={() => navigate(hrefFor(page + 1))}>
        다음
      </button>
    </nav>
  );
}

function Board({ page, revision, refresh, navigate, openComposer, checkingSession }) {
  const state = useRemote(loadPage, page, revision);
  const data = state?.data;
  const meta = data?.page ?? data;

  return (
    <section className="board" aria-labelledby="board-heading">
      <div className="section-heading">
        <div className="section-title">
          <h1 id="board-heading">질문 게시판</h1>
          {data && <span className="count">{meta.totalElements}개</span>}
        </div>
      </div>
      <div className="thread-list">
        {!state && <Placeholder heading="질문을 불러오는 중" status="status" />}
        {state?.error && (
          <Placeholder heading="질문을 불러오지 못했어요" status="alert">
            <p>{state.error.message}</p>
            <button className="button secondary" type="button" onClick={refresh}>다시 시도</button>
          </Placeholder>
        )}
        {data?.content.length === 0 && (
          <Placeholder heading={page ? '이 페이지에는 질문이 없어요' : '아직 등록된 질문이 없어요'}>
            {page
              ? <RouteLink className="button secondary" href="/" navigate={navigate}>첫 페이지</RouteLink>
              : <button className="button secondary" type="button" onClick={openComposer} disabled={checkingSession}>첫 질문 쓰기</button>}
          </Placeholder>
        )}
        {data?.content.length > 0 && (
          <table className="thread-table" aria-labelledby="board-heading">
            <thead>
              <tr className="thread-table-heading">
                <th className="thread-number" scope="col">번호</th>
                <th className="thread-title" scope="col">제목</th>
                <th className="thread-author" scope="col">작성자</th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((question) => (
                <tr className="thread-row" key={question.id}>
                  <td className="thread-number">{question.id}</td>
                  <td className="thread-title">
                    <RouteLink href={hrefFor(page, question.id)} navigate={navigate} title={question.subject}>
                      {question.subject}
                    </RouteLink>
                  </td>
                  <td className="thread-author" title={question.author ?? undefined}>{question.author ?? '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {data && <Pagination page={page} total={meta.totalPages} navigate={navigate} />}
    </section>
  );
}

function ThreadForm({ type, save, onCancel, onBusyChange, initialPost }) {
  const formId = useId();
  const [subject, setSubject] = useState(initialPost?.subject ?? '');
  const [content, setContent] = useState(initialPost?.content ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const action = initialPost ? '수정' : '등록';

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    const input = { subject: subject.trim(), content: content.trim() };
    if (!input.subject || !input.content) {
      setError('제목과 본문을 모두 입력해 주세요.');
      return;
    }

    setBusy(true);
    onBusyChange?.(true);
    setError('');

    try {
      await save(input);
      setSubject('');
      setContent('');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={submit} aria-busy={busy}>
      <label className="field">
        <span id={`${formId}-subject-label`}>제목</span>
        <input
          name="subject" value={subject} onChange={(event) => setSubject(event.target.value)}
          maxLength={subjectLimit} placeholder={`${type} 제목을 입력해 주세요`} required disabled={busy}
          aria-labelledby={`${formId}-subject-label`} aria-describedby={`${formId}-subject-count`}
        />
        <small id={`${formId}-subject-count`}>{subject.length}/{subjectLimit}</small>
      </label>
      <label className="field">
        <span id={`${formId}-content-label`}>본문</span>
        <textarea
          name="content" value={content} onChange={(event) => setContent(event.target.value)}
          rows={4} maxLength={contentLimit} placeholder={`${type} 내용을 입력해 주세요`} required disabled={busy}
          aria-labelledby={`${formId}-content-label`} aria-describedby={`${formId}-content-count`}
        />
        <small id={`${formId}-content-count`}>{content.length}/{contentLimit}</small>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        {onCancel && <button className="button secondary" type="button" onClick={onCancel} disabled={busy}>취소</button>}
        <button className="button primary" type="submit" disabled={busy}>{busy ? `${action} 중` : `${type} ${action}`}</button>
      </div>
    </form>
  );
}

function PostActions({ kind, post, openEditor, confirmDelete }) {
  return (
    <div className="post-actions">
      <button
        className="button secondary" type="button" aria-label={`${kind} 수정: ${post.subject}`}
        onClick={() => openEditor({ kind, id: post.id, subject: post.subject, content: post.content })}
      >
        수정
      </button>
      <button
        className="button secondary danger-button" type="button" aria-label={`${kind} 삭제: ${post.subject}`}
        onClick={() => confirmDelete({ kind, id: post.id, title: post.subject })}
      >
        삭제
      </button>
    </div>
  );
}

function Detail({ id, page, revision, refresh, navigate, openEditor, confirmDelete, announce, membername, openAuth }) {
  const state = useRemote(loadQuestion, id, revision);
  const question = state?.data;

  async function addAnswer(input) {
    await createAnswer(id, input);
    refresh();
    announce('답변을 등록했습니다.');
  }

  return (
    <div className="detail-layout">
      <RouteLink className="back-link" href={hrefFor(page)} navigate={navigate}>질문 목록</RouteLink>
      {!state && <Placeholder heading="질문을 불러오는 중" status="status" />}
      {state?.error && (
        <Placeholder heading="질문을 불러오지 못했어요" status="alert">
          <p>{state.error.message}</p>
          <button className="button secondary" type="button" onClick={refresh}>다시 시도</button>
        </Placeholder>
      )}
      {question && (
        <>
          <article className="detail-card">
            <header className="detail-heading">
              <div>
                <h1>{question.subject}</h1>
                {question.author && <p className="detail-meta">{question.author}</p>}
              </div>
              {membername && question.author === membername && (
                <PostActions kind="질문" post={question} openEditor={openEditor} confirmDelete={confirmDelete} />
              )}
            </header>
            <p className="detail-content">{question.content}</p>
          </article>
          <section className="answers-card" aria-labelledby="answers-heading">
            <div className="section-heading">
              <div className="section-title"><h2 id="answers-heading">답변</h2><span className="count">{question.answers.length}개</span></div>
            </div>
            {question.answers.length === 0 && <p className="no-answers">아직 답변이 없어요.</p>}
            {question.answers.map((answer) => (
              <article className="answer-row" key={answer.id}>
                <div className="answer-copy">
                  <div className="answer-title">
                    <h3>{answer.subject}</h3>
                    {answer.author && <span className="answer-author">{answer.author}</span>}
                  </div>
                  <p>{answer.content}</p>
                </div>
                {membername && answer.author === membername && (
                  <PostActions kind="답변" post={answer} openEditor={openEditor} confirmDelete={confirmDelete} />
                )}
              </article>
            ))}
          </section>
          {membername !== null && (
            <section className="answer-compose" aria-labelledby="answer-compose-heading">
              <h2 id="answer-compose-heading">답변 쓰기</h2>
              {membername ? <ThreadForm type="답변" save={addAnswer} /> : (
                <div className="answer-signin">
                  <p>로그인하면 답변을 쓸 수 있어요.</p>
                  <button className="button secondary" type="button" onClick={openAuth}>로그인</button>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Dialog({ title, close, busy, children }) {
  const dialog = useRef(null);
  const headingId = useId();

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    element.querySelector('input')?.focus();
    return () => element.close();
  }, []);

  return (
    <dialog
      className="dialog" ref={dialog} aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="dialog-content">
        <div className="dialog-header">
          <h2 id={headingId}>{title}</h2>
          <button className="icon-button" type="button" aria-label="닫기" onClick={close} disabled={busy}><X size={22} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function AuthDialog({ close, onLogin }) {
  const memberFieldId = useId();
  const [isSignup, setIsSignup] = useState(false);
  const [membername, setMembername] = useState('');
  const [registered, setRegistered] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const memberField = useRef(null);
  const title = isSignup ? '회원가입' : '로그인';

  useEffect(() => {
    memberField.current?.focus();
  }, [isSignup]);

  function switchMode() {
    setIsSignup(!isSignup);
    setRegistered(false);
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    const form = new FormData(event.currentTarget);
    const username = membername.trim();
    const password = form.get('password');
    const confirmation = form.get('passwordConfirmation');

    if (!username || !password.trim()) {
      setError('아이디와 비밀번호를 입력해 주세요.');
      return;
    }

    if (isSignup) {
      if (username.length < 3 || username.length > 25) {
        setError('아이디는 3자 이상 25자 이하로 입력해 주세요.');
        return;
      }
      if (new TextEncoder().encode(password).length > 72) {
        setError('비밀번호는 UTF-8 기준 72바이트 이하로 입력해 주세요.');
        return;
      }
      if (password !== confirmation) {
        setError('비밀번호가 일치하지 않습니다.');
        return;
      }
    }

    setBusy(true);
    setError('');

    try {
      if (isSignup) {
        await signup({
          id: username,
          membername: username,
          email: form.get('email').trim(),
          password1: password,
          password2: confirmation,
        });
        setMembername(username);
        setRegistered(true);
        setIsSignup(false);
      } else {
        await login(username, password);
        onLogin(username);
      }
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog title={title} close={close} busy={busy}>
      <form key={title} className="form-grid" onSubmit={submit} aria-busy={busy}>
        {registered && <p className="auth-status" role="status">회원가입이 완료됐어요. 가입한 아이디로 로그인해 주세요.</p>}
        <label className="field">
          <span id={`${memberFieldId}-label`}>아이디</span>
          <input
            ref={memberField} name="membername" autoComplete="username" autoCapitalize="none" spellCheck={false}
            value={membername} onChange={(event) => setMembername(event.target.value)}
            required disabled={busy} aria-labelledby={`${memberFieldId}-label`}
            aria-describedby={isSignup ? `${memberFieldId}-hint` : undefined}
          />
          {isSignup && <small id={`${memberFieldId}-hint`}>3~25자</small>}
        </label>
        {isSignup && (
          <label className="field">
            <span>이메일</span>
            <input name="email" type="email" autoComplete="email" required disabled={busy} />
          </label>
        )}
        <label className="field">
          <span>비밀번호</span>
          <input
            name="password" type="password" required disabled={busy}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
          />
        </label>
        {isSignup && (
          <label className="field">
            <span>비밀번호 확인</span>
            <input name="passwordConfirmation" type="password" autoComplete="new-password" required disabled={busy} />
          </label>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions auth-actions">
          <button className="button secondary" type="button" onClick={switchMode} disabled={busy}>
            {isSignup ? '로그인' : '회원가입'}
          </button>
          <button className="button primary" type="submit" disabled={busy}>{busy ? `${title} 중` : title}</button>
        </div>
      </form>
    </Dialog>
  );
}

function ThreadDialog({ close, save, editTarget }) {
  const [busy, setBusy] = useState(false);
  const kind = editTarget?.kind ?? '질문';

  return (
    <Dialog title={`${kind} ${editTarget ? '수정' : '쓰기'}`} close={close} busy={busy}>
      <ThreadForm type={kind} initialPost={editTarget} save={save} onCancel={close} onBusyChange={setBusy} />
    </Dialog>
  );
}

function DeleteDialog({ target, close, remove }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function confirm(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');

    try {
      await remove(target);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog title={`${target.kind} 삭제`} close={close} busy={busy}>
      <p className="dialog-description">‘{target.title}’을(를) 삭제할까요?{target.kind === '질문' && ' 이 질문의 답변도 함께 삭제됩니다.'}</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <form className="form-actions" onSubmit={confirm}>
        <button className="button secondary" type="button" onClick={close} disabled={busy}>취소</button>
        <button className="button danger" type="submit" disabled={busy}>{busy ? '삭제 중' : '삭제'}</button>
      </form>
    </Dialog>
  );
}

function App() {
  const [route, setRoute] = useState(getRoute);
  const [revision, setRevision] = useState(0);
  const [composer, setComposer] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [authIntent, setAuthIntent] = useState(null);
  const [membername, setMembername] = useState(null);
  const [signingOut, setSigningOut] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const abort = new AbortController();
    loadCurrentMember(abort.signal).then((username) => {
      if (!abort.signal.aborted) setMembername(username);
    }).catch((error) => {
      if (!abort.signal.aborted) {
        setMembername('');
        setNotice({ message: error.message, error: true });
      }
    });
    return () => abort.abort();
  }, []);

  useEffect(() => {
    function onPopState() {
      setRoute(getRoute());
      setComposer(false);
      setEditTarget(null);
      setDeleteTarget(null);
      setAuthIntent(null);
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function navigate(href) {
    if (href !== window.location.pathname + window.location.search) window.history.pushState(null, '', href);
    setRoute(getRoute());
    window.scrollTo(0, 0);
  }

  function refresh() {
    setRevision((value) => value + 1);
  }

  function announce(message) {
    setNotice({ message });
  }

  function openAuth() {
    setAuthIntent('sign-in');
  }

  function openComposer() {
    if (membername) {
      setComposer(true);
      return;
    }

    setAuthIntent('question');
  }

  function finishLogin(username) {
    setMembername(username);
    setAuthIntent(null);
    if (authIntent === 'question') setComposer(true);
    announce('로그인했습니다.');
  }

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);

    try {
      await logout();
      setMembername('');
      announce('로그아웃했습니다.');
    } catch (failure) {
      setNotice({ message: failure.message, error: true });
    } finally {
      setSigningOut(false);
    }
  }

  async function saveQuestion(input) {
    await createQuestion(input);
    setComposer(false);
    navigate('/');
    refresh();
    announce('질문을 등록했습니다.');
  }

  async function saveEdit(target, input) {
    const modify = target.kind === '질문' ? modifyQuestion : modifyAnswer;
    await modify(target.id, input);
    setEditTarget((current) => current === target ? null : current);
    refresh();
    announce(`${target.kind}을 수정했습니다.`);
  }

  async function remove(target) {
    if (target.kind === '질문') {
      await deleteQuestion(target.id);
      navigate(hrefFor(route.page));
    } else {
      await deleteAnswer(target.id);
    }
    setDeleteTarget(null);
    refresh();
    announce(`${target.kind}을 삭제했습니다.`);
  }

  return (
    <>
      <Header
        navigate={navigate} openComposer={openComposer}
        membername={membername} openAuth={openAuth} signOut={signOut} signingOut={signingOut}
      />
      <main className="shell">
        {route.question
          ? <Detail id={route.question} page={route.page} revision={revision} refresh={refresh} navigate={navigate} openEditor={setEditTarget} confirmDelete={setDeleteTarget} announce={announce} membername={membername} openAuth={openAuth} />
          : <Board page={route.page} revision={revision} refresh={refresh} navigate={navigate} openComposer={openComposer} checkingSession={membername === null} />}
      </main>
      {authIntent && <AuthDialog close={() => setAuthIntent(null)} onLogin={finishLogin} />}
      {composer && <ThreadDialog close={() => setComposer(false)} save={saveQuestion} />}
      {editTarget && (
        <ThreadDialog
          key={`${editTarget.kind}-${editTarget.id}`}
          editTarget={editTarget}
          close={() => setEditTarget(null)}
          save={(input) => saveEdit(editTarget, input)}
        />
      )}
      {deleteTarget && <DeleteDialog target={deleteTarget} close={() => setDeleteTarget(null)} remove={remove} />}
      {notice && (
        <div className={`toast${notice.error ? ' toast-error' : ''}`} role={notice.error ? 'alert' : 'status'}>
          {notice.error ? <CircleAlert size={20} /> : <Check size={20} />} <span>{notice.message}</span>
          <button className="icon-button" type="button" aria-label="알림 닫기" onClick={() => setNotice(null)}><X size={17} /></button>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
