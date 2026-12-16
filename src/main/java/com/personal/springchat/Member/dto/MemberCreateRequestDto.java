package com.personal.springchat.Member.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;

@Getter
public class MemberCreateRequestDto {
    @NotBlank(message = "사용자의 id를 입력해주세요")
    @Size(min = 3, max = 25, message = " 최소 3글자 최대 25글자")
    private String id;

    @NotBlank(message ="이름을 입력해주세요")
    private String membername;

    @NotBlank(message = "이메일을 입력해주세요")
    @Email(message="올바른 이메일 주소를 입력해주세요")
    private String email;

    @NotBlank(message = "비밀번호를 입력해주세요")
    private String password1;

    @NotBlank(message = "비밀번호 확인를 입력해주세요")
    private String password2;
}