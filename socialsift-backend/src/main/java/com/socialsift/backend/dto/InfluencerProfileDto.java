package com.socialsift.backend.dto;

import lombok.Data;

@Data
public class InfluencerProfileDto {

    private Long id;

    private Long userId;

    private String userName;

    private String bio;

    private String category;

    private Long followersCount;
}
