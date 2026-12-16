package com.personal.springchat.Answer.dto;

import java.time.LocalDateTime;

import com.personal.springchat.Answer.entity.Answer;
import com.personal.springchat.Member.entity.Member;

import lombok.Getter;

@Getter
public class AnswerResponseDto {
    private final Integer id;
    private final Member author;
    private final String subject;
    private final String content;

    public AnswerResponseDto(Answer answer) { 
        this.id = answer.getId();
        this.author = answer.getAuthor();
        this.subject = answer.getSubject();
        this.content = answer.getContent();
    }
}
