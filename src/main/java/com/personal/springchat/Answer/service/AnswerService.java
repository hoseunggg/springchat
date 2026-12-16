package com.personal.springchat.Answer.service;

import java.security.Principal;
import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.personal.springchat.Answer.dto.AnswerRequestDto;
import com.personal.springchat.Answer.entity.Answer;
import com.personal.springchat.Answer.repository.AnswerRepository;
import com.personal.springchat.Member.entity.Member;
import com.personal.springchat.Member.repository.MemberRepository;
import com.personal.springchat.Question.entity.Question;
import com.personal.springchat.Question.service.QuestionService;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class AnswerService {
    private final AnswerRepository answerRepository;
    private final QuestionService questionService;
    private final MemberRepository memberRepository;
    
    @Transactional
    public void create(
        Integer questionId, 
        AnswerRequestDto dto, 
        String authorname ) {
        
        Question question = this.questionService.findQuestion(questionId);
        Member author = memberRepository.findByMembername(authorname)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        
        Answer answer = Answer.builder()
            .author(author)
            .subject(dto.getSubject())
            .content(dto.getContent())
            .question(question)
            .createTime(LocalDateTime.now())
            .build(); 
        this.answerRepository.save(answer);
    }

    private Answer findAnswer(
        Integer answerId) {
        
        return this.answerRepository.findById(answerId) 
            .orElseThrow(() -> 
                new ResponseStatusException(HttpStatus.NOT_FOUND, "answer not found")
            );
    }

    @Transactional
    public void delete(
        Integer answerId, 
        String authorname ) {

        Answer answer = findAnswer(answerId);

        if ( answer.getAuthor() == null || !answer.getAuthor().getMembername().equals(authorname)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "권한이 없습니다." );
        }
        this.answerRepository.delete(answer);
    }

    @Transactional
    public void modify(
        Integer answerId, 
        AnswerRequestDto dto, 
        String authorname ) {

        Answer answer = findAnswer(answerId);

        if ( answer.getAuthor() == null || !answer.getAuthor().getMembername().equals(authorname)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "권한이 없습니다." );
        }

        answer.modify(dto.getSubject(), dto.getContent());

    }        
}
