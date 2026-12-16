package com.personal.springchat.Member.service;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.personal.springchat.Member.dto.MemberCreateRequestDto;
import com.personal.springchat.Member.entity.Member;
import com.personal.springchat.Member.repository.MemberRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class MemberService {
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    
    public void create(MemberCreateRequestDto dto) {
        if ( !dto.getPassword1().equals(dto.getPassword2())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "비밀번호가 일치하지 않습니다");
        }
    

        Member member = Member.builder()
            .membername(dto.getMembername())
            .email(dto.getEmail())
            .passwordHash(passwordEncoder.encode(dto.getPassword1()))
            .build();

        try{
            memberRepository.save(member);
        } catch ( DataIntegrityViolationException error ) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "회원 정보가 중복되었습니다");
        }
    }
}