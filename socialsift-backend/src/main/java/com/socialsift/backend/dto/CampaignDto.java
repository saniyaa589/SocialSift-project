package com.socialsift.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CampaignDto {

    private Long id;

    @NotBlank
    private String title;

    private String description;

    private Double budget;

    private String status;

    private Long createdById;

    private String createdByName;
}
