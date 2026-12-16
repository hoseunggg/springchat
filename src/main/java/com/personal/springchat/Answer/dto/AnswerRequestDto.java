package com.personal.springchat.Answer.dto;

import com.personal.springchat.Member.entity.Member;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;

@Getter
public class AnswerRequestDto {

    @NotBlank
    @Size(max = 200)
    private String subject;

    @NotBlank
    private String content;
}
