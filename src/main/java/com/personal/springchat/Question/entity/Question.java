package com.personal.springchat.Question.entity;

import java.time.LocalDateTime;
import java.util.List;

import com.personal.springchat.Answer.entity.Answer;
import com.personal.springchat.Member.entity.Member;

import jakarta.persistence.CascadeType;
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
public class Question {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String content;
    private String subject;
    private LocalDateTime createTime;
    
    @OneToMany(mappedBy="question", cascade = CascadeType.REMOVE)
    private List<Answer> answerList;

    @ManyToOne(optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private Member author;

    private LocalDateTime modifyTime;

    @Builder
    public Question(
        Integer id, 
        String content, 
        String subject, 
        Member author,
        LocalDateTime createTime) {

        this.id = id;
        this.content = content;
        this.subject = subject;
        this.author = author;
        this.createTime = createTime ;
    }

    public void modify(String subject, String content) {
        this.subject = subject;
        this.content = content;
        this.modifyTime = LocalDateTime.now();
    }
}
