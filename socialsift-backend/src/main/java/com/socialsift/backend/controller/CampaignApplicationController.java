package com.socialsift.backend.controller;

import com.socialsift.backend.dto.CampaignApplicationDto;
import com.socialsift.backend.service.CampaignApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class CampaignApplicationController {

    private final CampaignApplicationService campaignApplicationService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('BRAND_MANAGER')")
    public ResponseEntity<List<CampaignApplicationDto>> getAllApplications() {
        return ResponseEntity.ok(campaignApplicationService.getAllApplications());
    }

    @GetMapping("/influencer/{influencerProfileId}")
    public ResponseEntity<List<CampaignApplicationDto>> getApplicationsByInfluencer(@PathVariable Long influencerProfileId) {
        return ResponseEntity.ok(campaignApplicationService.getApplicationsByInfluencer(influencerProfileId));
    }

    @PostMapping
    @PreAuthorize("hasRole('INFLUENCER')")
    public ResponseEntity<CampaignApplicationDto> applyForCampaign(@Valid @RequestBody CampaignApplicationDto dto) {
        return ResponseEntity.ok(campaignApplicationService.applyForCampaign(dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('INFLUENCER') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteApplication(@PathVariable Long id) {
        campaignApplicationService.deleteApplication(id);
        return ResponseEntity.noContent().build();
    }
}
