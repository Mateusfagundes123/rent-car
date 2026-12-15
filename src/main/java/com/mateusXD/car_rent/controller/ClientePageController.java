package com.mateusXD.car_rent.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ClientePageController {

    @GetMapping("/cliente/controle")
    public String paginaControleClientes() {
        return "clientes/clientes";
    }
}
