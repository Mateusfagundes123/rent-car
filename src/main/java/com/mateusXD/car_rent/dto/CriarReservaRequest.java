package com.mateusXD.car_rent.dto;

import java.time.LocalDate;

public record CriarReservaRequest (
    String cpf,
    String placa, 
    LocalDate inicioLocacao,
    LocalDate fimLocacao 
){}

