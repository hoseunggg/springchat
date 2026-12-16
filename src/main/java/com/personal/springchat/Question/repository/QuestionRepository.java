package com.personal.springchat.Question.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.personal.springchat.Question.entity.Question;

public interface QuestionRepository extends JpaRepository<Question, Integer>{
    Page<Question> findAll(Pageable pageable);
}
