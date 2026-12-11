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

import com.mateusXD.car_rent.entity.CarroModel;
import com.mateusXD.car_rent.entity.ClienteModel;
import com.mateusXD.car_rent.service.CarroService;
import com.mateusXD.car_rent.service.ClienteService;

@RestController
@RequestMapping("/cliente")
public class ClienteController {

    private final ClienteService clienteService;

    public ClienteController(ClienteService clieteService) {
        this.clienteService = clieteService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClienteModel cadastroCliente(@RequestBody ClienteModel cliente) {
        return clienteService.cadastrar(cliente);
    }

    @GetMapping
    public List<ClienteModel> listarClientes(){
        return clienteService.listar();
    }

    @DeleteMapping("/{cpf}")
    public void deletar(@PathVariable("cpf") String cpf){
        clienteService.deletar(cpf);
    }

    @PutMapping("/{cpf}")
    public void atualizar(@PathVariable("cpf") String cpf, @RequestBody ClienteModel cliente){
        clienteService.atualizar(cpf, cliente);
    }

    @GetMapping("/{cpf}")
    public ClienteModel cliente(@PathVariable("cpf") String cpf){
        return clienteService.cliente(cpf); 
    }





}
