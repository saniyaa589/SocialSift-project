package com.socialsift.backend.repository;

import com.socialsift.backend.entity.InfluencerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface InfluencerProfileRepository extends JpaRepository<InfluencerProfile, Long> {
    Optional<InfluencerProfile> findByUserId(Long userId);
}
