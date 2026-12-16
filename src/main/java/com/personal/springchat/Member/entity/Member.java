package com.personal.springchat.Member.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.Email;
import lombok.Getter;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AccessLevel;

@NoArgsConstructor(access = AccessLevel.PROTECTED)  
@Getter
@Entity
public class Member {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String membername;
    
    @Email
    private String email;
    
    private String passwordHash;
    
    @Builder
    public Member(
        Integer id,
        String membername,
        String email,
        String passwordHash ) {
            
        this.id = id;
        this.membername = membername;
        this.email = email;
        this.passwordHash = passwordHash;
    }
}
