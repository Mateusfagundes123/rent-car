package com.mateusXD.car_rent.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class CarroPageController {

    @GetMapping("/carro/controle")
    public String paginaControleCarros() {
        return "carros/carros";
    }
}
