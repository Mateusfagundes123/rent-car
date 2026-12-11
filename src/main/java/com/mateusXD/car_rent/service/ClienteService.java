package com.mateusXD.car_rent.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.mateusXD.car_rent.entity.ClienteModel;
import com.mateusXD.car_rent.repository.ClienteRepository;

import jakarta.transaction.Transactional;

@Service
public class ClienteService {
    private final ClienteRepository clienteRepository;

    public ClienteService(ClienteRepository clienteRepository){
        this.clienteRepository = clienteRepository; 
    }

    public ClienteModel buscarPorCpf(String cpf) {
    return clienteRepository.findByCpf(cpf)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Cliente não encontrado"));
    }
    
    public ClienteModel cadastrar(ClienteModel cliente){
        return clienteRepository.save(cliente);
    }

    public List<ClienteModel> listar(){
        return clienteRepository.findAll();
    } 

    public void deletar(String cpf){
        ClienteModel cliente = buscarPorCpf(cpf); 
        clienteRepository.delete(cliente);
    }

    @Transactional
    public ClienteModel atualizar(String cpf, ClienteModel novoCliente){
        ClienteModel cliente = buscarPorCpf(cpf);

        cliente.setNome(novoCliente.getNome());
        cliente.setEmail(novoCliente.getEmail());
        cliente.setIdade(novoCliente.getIdade());

        return clienteRepository.save(cliente);
    }

    public ClienteModel cliente(String cpf){
        ClienteModel cliente = buscarPorCpf(cpf); 
        return cliente;
    }

    



}
