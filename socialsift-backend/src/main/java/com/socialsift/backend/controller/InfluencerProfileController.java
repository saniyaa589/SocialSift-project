package com.socialsift.backend.controller;

import com.socialsift.backend.dto.InfluencerProfileDto;
import com.socialsift.backend.security.CustomUserDetails;
import com.socialsift.backend.service.InfluencerProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/influencer-profiles")
@RequiredArgsConstructor
public class InfluencerProfileController {

    private final InfluencerProfileService influencerProfileService;

    @GetMapping
    public ResponseEntity<List<InfluencerProfileDto>> getAllProfiles() {
        return ResponseEntity.ok(influencerProfileService.getAllProfiles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InfluencerProfileDto> getProfileById(@PathVariable Long id) {
        return ResponseEntity.ok(influencerProfileService.getProfileById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('INFLUENCER') or hasRole('ADMIN')")
    public ResponseEntity<InfluencerProfileDto> createProfile(@Valid @RequestBody InfluencerProfileDto dto,
                                                                 @AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.ok(influencerProfileService.createProfile(dto, currentUser.getUser()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('INFLUENCER') or hasRole('ADMIN')")
    public ResponseEntity<InfluencerProfileDto> updateProfile(@PathVariable Long id, @Valid @RequestBody InfluencerProfileDto dto) {
        return ResponseEntity.ok(influencerProfileService.updateProfile(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('INFLUENCER') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteProfile(@PathVariable Long id) {
        influencerProfileService.deleteProfile(id);
        return ResponseEntity.noContent().build();
    }
}
