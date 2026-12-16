package com.personal.springchat.Answer.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.personal.springchat.Answer.entity.Answer;

public interface AnswerRepository extends JpaRepository <Answer, Integer>{
    
}
