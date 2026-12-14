package com.mateusXD.car_rent.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mateusXD.car_rent.entity.CarroModel;
import com.mateusXD.car_rent.entity.ReservaModel;

public interface ReservaRepository  extends JpaRepository<ReservaModel, Long>{
        Optional<CarroModel> findById(String placa);
}
