package com.mateusXD.car_rent.service;

import com.mateusXD.car_rent.entity.CarroModel;
import com.mateusXD.car_rent.repository.CarroRepository;

import jakarta.transaction.Transactional;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CarroService {

    private final CarroRepository carroRepository;

    public CarroService(CarroRepository carroRepository) {
        this.carroRepository = carroRepository;
    }

   public CarroModel buscarPorPlaca(String placa) {
    return carroRepository.findByPlaca(placa)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Carro não encontrado"));
    }

    public CarroModel cadastrar(CarroModel carro) {
        return carroRepository.save(carro);
    }

    public List<CarroModel> listar(){
        return carroRepository.findAll();
    }

    public CarroModel listacar(String placa){
        CarroModel carro = buscarPorPlaca(placa);
        return carro;
    }

    public void deletar(String placa){
        CarroModel carro = buscarPorPlaca(placa);
        carroRepository.delete(carro);
    }

    @Transactional
    public CarroModel atualizar(String placa, CarroModel dadosRecebidos) {
        CarroModel carroExistente = buscarPorPlaca(placa);

        carroExistente.setCor(dadosRecebidos.getCor());
        carroExistente.setModelo(dadosRecebidos.getModelo());
        carroExistente.setPlaca(dadosRecebidos.getPlaca());

        return carroRepository.save(carroExistente);
    }

}
