package com.socialsift.backend.service;

import com.socialsift.backend.dto.InfluencerProfileDto;
import com.socialsift.backend.entity.InfluencerProfile;
import com.socialsift.backend.entity.User;
import com.socialsift.backend.exception.ResourceNotFoundException;
import com.socialsift.backend.repository.InfluencerProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InfluencerProfileService {

    private final InfluencerProfileRepository influencerProfileRepository;

    public List<InfluencerProfileDto> getAllProfiles() {
        return influencerProfileRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public InfluencerProfileDto getProfileById(Long id) {
        InfluencerProfile profile = influencerProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found with id: " + id));
        return mapToDto(profile);
    }

    public InfluencerProfileDto createProfile(InfluencerProfileDto dto, User currentUser) {
        InfluencerProfile profile = new InfluencerProfile();
        profile.setUser(currentUser);
        profile.setBio(dto.getBio());
        profile.setCategory(dto.getCategory());
        profile.setFollowersCount(dto.getFollowersCount());

        InfluencerProfile saved = influencerProfileRepository.save(profile);
        return mapToDto(saved);
    }

    public InfluencerProfileDto updateProfile(Long id, InfluencerProfileDto dto) {
        InfluencerProfile profile = influencerProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found with id: " + id));

        profile.setBio(dto.getBio());
        profile.setCategory(dto.getCategory());
        profile.setFollowersCount(dto.getFollowersCount());

        InfluencerProfile updated = influencerProfileRepository.save(profile);
        return mapToDto(updated);
    }

    public void deleteProfile(Long id) {
        InfluencerProfile profile = influencerProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found with id: " + id));
        influencerProfileRepository.delete(profile);
    }

    private InfluencerProfileDto mapToDto(InfluencerProfile profile) {
        InfluencerProfileDto dto = new InfluencerProfileDto();
        dto.setId(profile.getId());
        dto.setUserId(profile.getUser().getId());
        dto.setUserName(profile.getUser().getName());
        dto.setBio(profile.getBio());
        dto.setCategory(profile.getCategory());
        dto.setFollowersCount(profile.getFollowersCount());
        return dto;
    }
}
