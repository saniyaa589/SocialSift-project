package com.socialsift.backend.repository;

import com.socialsift.backend.entity.CampaignApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CampaignApplicationRepository extends JpaRepository<CampaignApplication, Long> {
    List<CampaignApplication> findByInfluencerProfileId(Long influencerProfileId);
}
