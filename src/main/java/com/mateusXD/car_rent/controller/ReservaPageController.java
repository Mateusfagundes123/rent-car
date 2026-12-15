package com.mateusXD.car_rent.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ReservaPageController {

    @GetMapping("/Reserva/controle")
    public String paginaControleReservas() {
        return "reservas/reservas";
    }
}
