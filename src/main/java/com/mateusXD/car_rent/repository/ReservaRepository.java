package com.mateusXD.car_rent.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mateusXD.car_rent.entity.ReservaModel;

public interface ReservaRepository extends JpaRepository<ReservaModel, Long> {
}
