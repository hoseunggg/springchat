package com.personal.springchat.Answer.entity;

import java.time.LocalDateTime;

import com.personal.springchat.Member.entity.Member;
import com.personal.springchat.Question.entity.Question;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AccessLevel;

@NoArgsConstructor(access = AccessLevel.PROTECTED)  
@Getter
@Entity
public class Answer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne 
    @JoinColumn(name = "author_id")
    private Member author;

    private String content;
    private String subject;
    
    private LocalDateTime createTime;
     
    @ManyToOne
    private Question question;

    private LocalDateTime modifyTime;

    @Builder
    public Answer(
        Integer id,
        Member author,
        String content,
        String subject,
        LocalDateTime createTime,
        Question question ) {
        
        this.id = id;
        this.author = author;
        this.content = content;
        this.subject = subject;
        this.createTime =createTime;
        this.question = question;
    }
    
    public void modify(String subject, String content) {
        this.subject = subject;
        this.content = content;
        this.modifyTime = LocalDateTime.now();
    }
}
