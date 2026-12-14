package com.mateusXD.car_rent.controller;

import com.mateusXD.car_rent.entity.CarroModel;
import com.mateusXD.car_rent.service.CarroService;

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

@RestController
@RequestMapping("/carro")
public class CarroController {

    private final CarroService carroService;

    public CarroController(CarroService carroService) {
        this.carroService = carroService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CarroModel cadastroCarro(@RequestBody CarroModel carro) {
        return carroService.cadastrar(carro);
    }

    @GetMapping
    public List<CarroModel> listarCarros(){
        return carroService.listar();
    }

    @DeleteMapping("/{placa}")
    public void deletarCarro(@PathVariable("placa") String placa){
        carroService.deletar(placa);
    }

    @PutMapping("/{placa}")
    public CarroModel atualizarCarro(@PathVariable("placa") String placa, @RequestBody CarroModel carro){
        return carroService.atualizar(placa, carro);
    }

    @GetMapping("/{placa}")
    public CarroModel listacar(@PathVariable("placa") String placa){
        return carroService.listacar(placa);
    }
}


