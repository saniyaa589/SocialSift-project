package com.socialsift.backend.service;

import com.socialsift.backend.entity.RoleType;
import com.socialsift.backend.entity.User;
import com.socialsift.backend.exception.ResourceNotFoundException;
import com.socialsift.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public User changeUserRole(Long id, String role) {
        User user = getUserById(id);
        user.setRole(RoleType.valueOf(role.toUpperCase()));
        return userRepository.save(user);
    }
}
