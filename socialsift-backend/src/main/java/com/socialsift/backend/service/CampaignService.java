package com.socialsift.backend.service;

import com.socialsift.backend.dto.CampaignDto;
import com.socialsift.backend.entity.Campaign;
import com.socialsift.backend.entity.User;
import com.socialsift.backend.exception.ResourceNotFoundException;
import com.socialsift.backend.repository.CampaignRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CampaignService {

    private final CampaignRepository campaignRepository;

    public List<CampaignDto> getAllCampaigns() {
        return campaignRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public CampaignDto getCampaignById(Long id) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));
        return mapToDto(campaign);
    }

    public CampaignDto createCampaign(CampaignDto dto, User currentUser) {
        Campaign campaign = new Campaign();
        campaign.setTitle(dto.getTitle());
        campaign.setDescription(dto.getDescription());
        campaign.setBudget(dto.getBudget());
        campaign.setStatus(dto.getStatus() != null ? dto.getStatus() : "ACTIVE");
        campaign.setCreatedBy(currentUser);

        Campaign saved = campaignRepository.save(campaign);
        return mapToDto(saved);
    }

    public CampaignDto updateCampaign(Long id, CampaignDto dto) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));

        campaign.setTitle(dto.getTitle());
        campaign.setDescription(dto.getDescription());
        campaign.setBudget(dto.getBudget());
        campaign.setStatus(dto.getStatus());

        Campaign updated = campaignRepository.save(campaign);
        return mapToDto(updated);
    }

    public void deleteCampaign(Long id) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));
        campaignRepository.delete(campaign);
    }

    private CampaignDto mapToDto(Campaign campaign) {
        CampaignDto dto = new CampaignDto();
        dto.setId(campaign.getId());
        dto.setTitle(campaign.getTitle());
        dto.setDescription(campaign.getDescription());
        dto.setBudget(campaign.getBudget());
        dto.setStatus(campaign.getStatus());
        dto.setCreatedById(campaign.getCreatedBy().getId());
        dto.setCreatedByName(campaign.getCreatedBy().getName());
        return dto;
    }
}
