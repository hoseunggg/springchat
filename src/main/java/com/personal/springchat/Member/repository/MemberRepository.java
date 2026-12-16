package com.personal.springchat.Member.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.personal.springchat.Member.entity.Member;

public interface MemberRepository extends JpaRepository<Member, Integer>{

    Optional<Member> findByMembername(String membername);
    
}
