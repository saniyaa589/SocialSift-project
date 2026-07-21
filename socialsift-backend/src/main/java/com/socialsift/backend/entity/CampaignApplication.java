package com.socialsift.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "campaign_applications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CampaignApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "campaign_id", nullable = false)
    private Campaign campaign;

    @ManyToOne
    @JoinColumn(name = "influencer_profile_id", nullable = false)
    private InfluencerProfile influencerProfile;

    @Column(nullable = false)
    private String status;
}
