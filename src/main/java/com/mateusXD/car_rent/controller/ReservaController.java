package com.mateusXD.car_rent.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.mateusXD.car_rent.dto.CriarReservaRequest;
import com.mateusXD.car_rent.entity.ReservaModel;
import com.mateusXD.car_rent.service.ReservaService;

@RestController
@RequestMapping("/Reserva")
public class ReservaController {
    
    private final ReservaService reservaService; 

    public ReservaController (ReservaService reservaService){
        this.reservaService = reservaService; 
    }


    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservaModel cadastrarReserva(@RequestBody CriarReservaRequest dados) {
        return reservaService.cadastrar(dados);
    }

    @GetMapping
    public List<ReservaModel> listarReservas(){
        return reservaService.listar();
    }

    @PutMapping("/{id}")
    public ReservaModel atualizarReserva(
            @PathVariable("id") Long id,
            @RequestBody CriarReservaRequest dados) {
        return reservaService.atualizar(id, dados);
    }

    @DeleteMapping("/{id}")
    public void deletar(@PathVariable("id") Long id){
        reservaService.deletar(id); 
    }

}
