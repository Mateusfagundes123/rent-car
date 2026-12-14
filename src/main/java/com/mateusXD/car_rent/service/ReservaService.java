package com.mateusXD.car_rent.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.mateusXD.car_rent.dto.CriarReservaRequest;
import com.mateusXD.car_rent.entity.CarroModel;
import com.mateusXD.car_rent.entity.ClienteModel;
import com.mateusXD.car_rent.entity.ReservaModel;
import com.mateusXD.car_rent.repository.CarroRepository;
import com.mateusXD.car_rent.repository.ClienteRepository;
import com.mateusXD.car_rent.repository.ReservaRepository;

@Service
public class ReservaService {
    private final ReservaRepository reservaRepository;
    private final CarroRepository carroRepository;
    private final ClienteRepository clienteRepository;

    public ReservaService(
            ReservaRepository reservaRepository,
            CarroRepository carroRepository,
            ClienteRepository clienteRepository) {
        this.reservaRepository = reservaRepository;
        this.carroRepository = carroRepository;
        this.clienteRepository = clienteRepository;
    }

    public ReservaModel cadastrar(CriarReservaRequest dados) {
        validarPeriodo(dados);

        CarroModel carro = carroRepository.findByPlaca(dados.placa())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Carro não encontrado"));

        ClienteModel cliente = clienteRepository.findByCpf(dados.cpf())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cliente não encontrado"));

        ReservaModel reserva = new ReservaModel();
        reserva.setCarro(carro);
        reserva.setCliente(cliente);
        reserva.setInicioLocacao(dados.inicioLocacao());
        reserva.setFimLocacao(dados.fimLocacao());

        return reservaRepository.save(reserva);
    }

    public ReservaModel buscarPorId(Long id) {
        return reservaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Reserva não encontrada"));
    }

    public List<ReservaModel> listar() {
        return reservaRepository.findAll();
    }

    public void deletar(Long id) {
        ReservaModel reserva = buscarPorId(id);
        reservaRepository.delete(reserva);
    }

    public ReservaModel atualizar(Long id, CriarReservaRequest dados) {
        validarPeriodo(dados);
        ReservaModel reservaExistente = buscarPorId(id);

        CarroModel carroNovo = carroRepository.findByPlaca(dados.placa())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Carro não encontrado"));
        reservaExistente.setCarro(carroNovo);

        ClienteModel clienteNovo = clienteRepository.findByCpf(dados.cpf())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cliente não encontrado"));
        reservaExistente.setCliente(clienteNovo);

        reservaExistente.setInicioLocacao(dados.inicioLocacao());
        reservaExistente.setFimLocacao(dados.fimLocacao());

        return reservaRepository.save(reservaExistente);
    }

    private void validarPeriodo(CriarReservaRequest dados) {
        if (dados.inicioLocacao() == null
                || dados.fimLocacao() == null
                || !dados.fimLocacao().isAfter(dados.inicioLocacao())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A data final deve ser posterior à data inicial");
        }
    }
}
