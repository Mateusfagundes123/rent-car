package com.mateusXD.car_rent.repository;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.mateusXD.car_rent.entity.ClienteModel;

public interface ClienteRepository extends  JpaRepository<ClienteModel, Long> {
    Optional<ClienteModel> findByCpf(String cpf);
}


