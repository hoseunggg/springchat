package com.personal.springchat.Question.dto;

import java.util.List;

import com.personal.springchat.Answer.dto.AnswerResponseDto;
import com.personal.springchat.Question.entity.Question;

import lombok.Getter;

@Getter
public class QuestionDetailResponseDto extends QuestionResponseDto{
    private final List<AnswerResponseDto> answers;
    
    public QuestionDetailResponseDto(Question question) {
        super(question);

        this.answers = question.getAnswerList().stream()
            .map(AnswerResponseDto::new)
            .toList();
    }
}
