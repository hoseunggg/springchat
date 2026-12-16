package com.personal.springchat.Answer.controller;

import java.security.Principal;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.personal.springchat.Answer.dto.AnswerRequestDto;
import com.personal.springchat.Answer.service.AnswerService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequestMapping("/api/answer")
@RequiredArgsConstructor
@RestController
public class AnswerController {
    private final AnswerService answerService;

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/create/{questionId}")
    public ResponseEntity<Void> AnswerCreate(
        @PathVariable("questionId") int questionId,
        @RequestBody AnswerRequestDto dto,
        Principal principal
    ) {
        this.answerService.create(questionId, dto, principal.getName());

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PreAuthorize("isAuthenticated()")
    @DeleteMapping("delete/{answerId}")
    public ResponseEntity<Void> AnswerDelete(
        @PathVariable("answerId") Integer answerId,
        Principal principal ) {
            this.answerService.delete(answerId, principal.getName());

            return ResponseEntity.noContent().build();
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("modify/{answerId}")
    public ResponseEntity<Void> AnswerModify( 
        @PathVariable("answerId") Integer answerId,
        @Valid @RequestBody AnswerRequestDto dto,
        Principal principal ) {
        
        this.answerService.modify(answerId, dto, principal.getName());
        
        return ResponseEntity.noContent().build();
    } 
        
}
