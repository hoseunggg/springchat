package com.personal.springchat.Question.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;

@Getter
public class QuestionRequestDto {

    private String author;

    @NotBlank
    @Size(max = 200)
    private String subject;

    @NotBlank
    private String content;
    
}
