package com.socialsift.backend.service;

import com.socialsift.backend.dto.CampaignApplicationDto;
import com.socialsift.backend.entity.Campaign;
import com.socialsift.backend.entity.CampaignApplication;
import com.socialsift.backend.entity.InfluencerProfile;
import com.socialsift.backend.exception.ResourceNotFoundException;
import com.socialsift.backend.repository.CampaignApplicationRepository;
import com.socialsift.backend.repository.CampaignRepository;
import com.socialsift.backend.repository.InfluencerProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CampaignApplicationService {

    private final CampaignApplicationRepository campaignApplicationRepository;
    private final CampaignRepository campaignRepository;
    private final InfluencerProfileRepository influencerProfileRepository;

    public List<CampaignApplicationDto> getAllApplications() {
        return campaignApplicationRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<CampaignApplicationDto> getApplicationsByInfluencer(Long influencerProfileId) {
        return campaignApplicationRepository.findByInfluencerProfileId(influencerProfileId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public CampaignApplicationDto applyForCampaign(CampaignApplicationDto dto) {
        Campaign campaign = campaignRepository.findById(dto.getCampaignId())
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + dto.getCampaignId()));

        InfluencerProfile profile = influencerProfileRepository.findById(dto.getInfluencerProfileId())
                .orElseThrow(() -> new ResourceNotFoundException("Influencer profile not found with id: " + dto.getInfluencerProfileId()));

        CampaignApplication application = new CampaignApplication();
        application.setCampaign(campaign);
        application.setInfluencerProfile(profile);
        application.setStatus("PENDING");

        CampaignApplication saved = campaignApplicationRepository.save(application);
        return mapToDto(saved);
    }

    public void deleteApplication(Long id) {
        CampaignApplication application = campaignApplicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + id));
        campaignApplicationRepository.delete(application);
    }

    private CampaignApplicationDto mapToDto(CampaignApplication application) {
        CampaignApplicationDto dto = new CampaignApplicationDto();
        dto.setId(application.getId());
        dto.setCampaignId(application.getCampaign().getId());
        dto.setCampaignTitle(application.getCampaign().getTitle());
        dto.setInfluencerProfileId(application.getInfluencerProfile().getId());
        dto.setInfluencerName(application.getInfluencerProfile().getUser().getName());
        dto.setStatus(application.getStatus());
        return dto;
    }
}
