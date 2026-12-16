const errors = {
  400: '입력 내용을 다시 확인해 주세요.',
  404: '이미 삭제되었거나 존재하지 않는 글입니다.',
  409: '요청을 처리하는 중에 데이터가 변경됐습니다. 다시 시도해 주세요.',
};

const modifyErrors = {
  ...errors,
  400: '제목과 내용을 다시 확인해 주세요.',
  401: '다시 로그인한 후 수정해 주세요.',
  403: '수정 권한이나 로그인 상태를 확인해 주세요.',
};

async function fetchResponse(path, options) {
  try {
    return await fetch(path, options);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
  }
}

async function csrfHeaders(signal) {
  const response = await fetchResponse('/api/member/csrf', { signal });
  if (!response.ok) {
    throw new Error('보안 토큰을 가져오지 못했습니다. 다시 시도해 주세요.');
  }

  const { headerName, token } = await response.json();
  return { [headerName]: token };
}

async function request(path, { body, errorMessages = errors, ...options } = {}) {
  const writesData = options.method === 'POST' || options.method === 'DELETE';
  const headers = writesData ? await csrfHeaders(options.signal) : {};
  let requestBody = body;

  if (body !== undefined && !(body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json';
    requestBody = JSON.stringify(body);
  }

  const response = await fetchResponse(path, { ...options, headers, body: requestBody });
  if (options.redirect === 'manual' && response.type === 'opaqueredirect') return;
  if (writesData && response.redirected) {
    throw new Error('다시 로그인한 후 요청해 주세요.');
  }
  if (!response.ok) {
    throw new Error(errorMessages[response.status] ?? '서버에서 요청을 처리하지 못했습니다.');
  }

  if (response.status === 201 || response.status === 204) return;
  return response.json();
}

function normalizeAuthor(entry) {
  const { author } = entry;
  const name = typeof author === 'string' ? author : author?.membername;
  return { ...entry, author: typeof name === 'string' ? name : null };
}

export async function loadPage(page, signal) {
  const result = await request(`/api/question/list?page=${page}`, { signal });
  return { ...result, content: result.content.map(normalizeAuthor) };
}

export async function loadQuestion(id, signal) {
  const question = await request(`/api/question/${id}`, { signal });
  return { ...normalizeAuthor(question), answers: question.answers.map(normalizeAuthor) };
}

export const createQuestion = (body) => request('/api/question', { method: 'POST', body });
export const createAnswer = (id, body) => request(`/api/answer/create/${id}`, { method: 'POST', body });
export const modifyQuestion = (id, body) => request(`/api/question/modify/${id}`, { method: 'POST', body, errorMessages: modifyErrors });
export const modifyAnswer = (id, body) => request(`/api/answer/modify/${id}`, { method: 'POST', body, errorMessages: modifyErrors });
export const deleteQuestion = (id) => request(`/api/question/delete/${id}`, { method: 'DELETE' });
export const deleteAnswer = (id) => request(`/api/answer/delete/${id}`, { method: 'DELETE' });

export async function loadCurrentMember(signal) {
  const response = await fetchResponse('/api/member/me', { signal });
  if (response.status === 401) return '';
  if (!response.ok) throw new Error('로그인 상태를 확인하지 못했습니다.');

  const { membername } = await response.json();
  return membername;
}

export function login(membername, password) {
  return request('/api/member/login', {
    method: 'POST',
    body: new URLSearchParams({ membername, password }),
    errorMessages: {
      401: '아이디 또는 비밀번호를 확인해 주세요.',
      403: '로그인 요청을 확인할 수 없습니다. 다시 시도해 주세요.',
    },
  });
}

export function signup({ id, membername, email, password1, password2 }) {
  return request('/api/member/signup', {
    method: 'POST',
    body: { id, membername, email, password1, password2 },
    errorMessages: {
      400: '입력 내용을 확인해 주세요. 두 비밀번호가 일치해야 합니다.',
      403: '회원가입 요청을 확인할 수 없습니다. 다시 시도해 주세요.',
      409: '이미 사용 중인 회원 정보입니다.',
    },
  });
}

export function logout() {
  return request('/user/logout', {
    method: 'POST',
    redirect: 'manual',
    errorMessages: {
      403: '로그아웃 요청을 확인할 수 없습니다. 다시 시도해 주세요.',
    },
  });
}
