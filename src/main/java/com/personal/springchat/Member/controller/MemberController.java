package com.personal.springchat.Member.controller;

import java.security.Principal;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.personal.springchat.Member.dto.MemberCreateRequestDto;
import com.personal.springchat.Member.service.MemberService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequestMapping("/api/member")
@RequiredArgsConstructor
@RestController
public class MemberController {
    private final MemberService memberService;
    
    @PostMapping("/signup")
    public ResponseEntity<Void> signup (
        @Valid @RequestBody MemberCreateRequestDto dto ) {
        memberService.create(dto);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("me")
    public ResponseEntity<Map<String, String>> me (Principal principal) {
        if ( principal == null ) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.ok(Map.of("membername", principal.getName()));
    }
}
