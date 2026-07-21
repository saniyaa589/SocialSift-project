package com.socialsift.backend.controller;

import com.socialsift.backend.dto.CampaignDto;
import com.socialsift.backend.security.CustomUserDetails;
import com.socialsift.backend.service.CampaignService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campaigns")
@RequiredArgsConstructor
public class CampaignController {

    private final CampaignService campaignService;

    @GetMapping
    public ResponseEntity<List<CampaignDto>> getAllCampaigns() {
        return ResponseEntity.ok(campaignService.getAllCampaigns());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CampaignDto> getCampaignById(@PathVariable Long id) {
        return ResponseEntity.ok(campaignService.getCampaignById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('BRAND_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<CampaignDto> createCampaign(@Valid @RequestBody CampaignDto dto,
                                                        @AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.ok(campaignService.createCampaign(dto, currentUser.getUser()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('BRAND_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<CampaignDto> updateCampaign(@PathVariable Long id, @Valid @RequestBody CampaignDto dto) {
        return ResponseEntity.ok(campaignService.updateCampaign(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('BRAND_MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCampaign(@PathVariable Long id) {
        campaignService.deleteCampaign(id);
        return ResponseEntity.noContent().build();
    }
}
