package com.personal.springchat.Question.controller;


import java.net.URI;
import java.security.Principal;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.personal.springchat.Answer.dto.AnswerRequestDto;
import com.personal.springchat.Question.dto.QuestionDetailResponseDto;
import com.personal.springchat.Question.dto.QuestionRequestDto;
import com.personal.springchat.Question.dto.QuestionResponseDto;
import com.personal.springchat.Question.entity.Question;
import com.personal.springchat.Question.service.QuestionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequestMapping("/api/question")
@RequiredArgsConstructor
@RestController
public class QuestionController {

    private final QuestionService questionService;

     @GetMapping("/list")
    public Page<QuestionResponseDto> QuestionList(
        @RequestParam(value = "page", defaultValue = "0") int page ) {
        return this.questionService.getList(page);
    }

    @GetMapping("/{questionId}")
    public QuestionDetailResponseDto QuestionDetail(
        @PathVariable("questionId") Integer questionId ) {
        return this.questionService.getQuestionDetail(questionId);
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping
    public ResponseEntity<Void> QuestionCreate(
        @Valid @RequestBody QuestionRequestDto dto,
        Principal principal
    ) {
        this.questionService.create(dto, principal.getName());

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/detail/{questionId}")
    public QuestionResponseDto QuestionDetail( @PathVariable("questionId") int questionId) {
        return this.questionService.getQuestion(questionId);
    } 


   @PreAuthorize("isAuthenticated()")
    @DeleteMapping("delete/{questionId}")
    public ResponseEntity<Void> QuestionDelete(
        @PathVariable("questionId") Integer questionId,
        Principal principal ) {
            this.questionService.delete(questionId, principal.getName());

            return ResponseEntity.noContent().build();
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("modify/{questionId}")
    public ResponseEntity<Void> QuestionModify( 
        @PathVariable("questionId") Integer questionId,
        @Valid @RequestBody QuestionRequestDto dto,
        Principal principal ) {
        
        this.questionService.modify(questionId, dto, principal.getName());
        
        return ResponseEntity.noContent().build();
    } 

}
