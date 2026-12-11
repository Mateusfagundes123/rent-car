package com.mateusXD.car_rent.repository;

import com.mateusXD.car_rent.entity.CarroModel;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CarroRepository extends JpaRepository<CarroModel, Long> {
    Optional<CarroModel> findByPlaca(String placa);
}
