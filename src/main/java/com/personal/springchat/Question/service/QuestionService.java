package com.personal.springchat.Question.service;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.personal.springchat.Answer.dto.AnswerRequestDto;
import com.personal.springchat.Answer.entity.Answer;
import com.personal.springchat.Member.entity.Member;
import com.personal.springchat.Member.repository.MemberRepository;
import com.personal.springchat.Question.dto.QuestionDetailResponseDto;
import com.personal.springchat.Question.dto.QuestionRequestDto;
import com.personal.springchat.Question.dto.QuestionResponseDto;
import com.personal.springchat.Question.entity.Question;
import com.personal.springchat.Question.repository.QuestionRepository;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class QuestionService {
    private final QuestionRepository questionRepository;
    private final MemberRepository memberRepository;
    
    @Transactional
    public void create ( QuestionRequestDto dto, String membername ) {

        Member author = memberRepository.findByMembername(membername)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        Question question = Question.builder()
            .subject(dto.getSubject())
            .content(dto.getContent())
            .author(author)
            .createTime(LocalDateTime.now())
            .build(); 
        this.questionRepository.save(question);
    }

    public Question findQuestion(Integer quesitonId) {
        return this.questionRepository.findById(quesitonId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    public Page<QuestionResponseDto> getList(Integer page) {
        Pageable pageable = PageRequest.of(
            page, 10, Sort.by(Sort.Direction.DESC, "createTime") 
        );
        
        return this.questionRepository.findAll(pageable).map(QuestionResponseDto::new);
    }

    public QuestionResponseDto getQuestion(Integer quesitonId) {
        return new QuestionResponseDto(findQuestion(quesitonId));
    }

    public QuestionDetailResponseDto getQuestionDetail(Integer quesitonId) {
        return new QuestionDetailResponseDto(findQuestion(quesitonId));
    }
    
    @Transactional
    public void delete(
        Integer questionId, 
        String authorname ) {

        Question question = findQuestion(questionId);

        if ( question.getAuthor() == null || !question.getAuthor().getMembername().equals(authorname)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "권한이 없습니다." );
        }
        this.questionRepository.delete(question);
    }

    @Transactional
    public void modify(
        Integer questionId, 
        QuestionRequestDto dto, 
        String authorname ) {

        Question question = findQuestion(questionId);

        if ( question.getAuthor() == null || !question.getAuthor().getMembername().equals(authorname)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "권한이 없습니다." );
        }

        question.modify(dto.getSubject(), dto.getContent());

    }        

}
