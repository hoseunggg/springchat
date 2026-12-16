package com.personal.springchat.Question.dto;

import com.personal.springchat.Member.entity.Member;
import com.personal.springchat.Question.entity.Question;

import lombok.Getter;

@Getter
public class QuestionResponseDto {
    private final Integer id;
    private final String subject;
    private final String content;
    private final String author;

    public QuestionResponseDto(Question question) { 
        this.id = question.getId();
        this.subject = question.getSubject();
        this.content = question.getContent();
        this.author = question.getAuthor().getMembername();
    }
}
