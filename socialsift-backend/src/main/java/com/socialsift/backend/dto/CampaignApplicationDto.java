package com.socialsift.backend.dto;

import lombok.Data;

@Data
public class CampaignApplicationDto {

    private Long id;

    private Long campaignId;

    private String campaignTitle;

    private Long influencerProfileId;

    private String influencerName;

    private String status;
}
