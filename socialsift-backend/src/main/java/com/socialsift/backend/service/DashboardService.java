package com.socialsift.backend.service;

import com.socialsift.backend.repository.CampaignApplicationRepository;
import com.socialsift.backend.repository.CampaignRepository;
import com.socialsift.backend.repository.InfluencerProfileRepository;
import com.socialsift.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepository;
    private final CampaignRepository campaignRepository;
    private final InfluencerProfileRepository influencerProfileRepository;
    private final CampaignApplicationRepository campaignApplicationRepository;

    public Map<String, Long> getDashboardStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalCampaigns", campaignRepository.count());
        stats.put("totalInfluencers", influencerProfileRepository.count());
        stats.put("totalApplications", campaignApplicationRepository.count());
        return stats;
    }
}
