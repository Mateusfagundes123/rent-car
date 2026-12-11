package com.mateusXD.car_rent.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import java.util.Date;

@Entity
@Table(name = "T_RESERVAS")
@NoArgsConstructor
@AllArgsConstructor


public class ReservaModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Date inicioLoccao;

    private Date fimLocacao;
    
/*
    @ManyToOne
    private CarroModel carro;

    private ClienteModel cliente;
*/
}
