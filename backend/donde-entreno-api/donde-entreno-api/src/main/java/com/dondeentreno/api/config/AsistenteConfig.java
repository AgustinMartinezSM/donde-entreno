package com.dondeentreno.api.config;

import com.dondeentreno.api.asistente.AsistenteGemini;
import com.dondeentreno.api.asistente.AsistenteProperties;
import com.dondeentreno.api.asistente.LimitadorConsultas;
import com.dondeentreno.api.asistente.MotorAsistenteRemoto;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

import java.time.Clock;

/**
 * Config del asistente.
 *
 * Igual que el almacenamiento: los beans existen siempre, configurado o
 * no. Sin variables de entorno el asistente responde con el motor local
 * y Gemini queda apagado, así que el deploy es tolerante al orden.
 *
 * El reloj se pasa por constructor y no como bean, igual que en
 * JwtService: los tests construyen el limitador con un Clock fijo y no
 * hace falta publicar un Clock global que después compita en otras
 * inyecciones por tipo.
 */
@Configuration
@EnableConfigurationProperties(AsistenteProperties.class)
public class AsistenteConfig {

    /** Como bean para que las pruebas puedan fijar qué día es "hoy". */
    @Bean
    public Clock relojAsistente() {
        return Clock.systemUTC();
    }

    @Bean
    public LimitadorConsultas limitadorConsultas(AsistenteProperties propiedades, Clock relojAsistente) {
        return new LimitadorConsultas(propiedades, relojAsistente);
    }

    /**
     * El motor remoto existe siempre; si Gemini está apagado o sin
     * credenciales, responde que no está disponible y el asistente usa
     * solo el motor local. Encender o apagar es una variable de entorno,
     * sin tocar código.
     */
    @Bean
    public MotorAsistenteRemoto motorAsistenteRemoto(
            AsistenteProperties propiedades,
            RestClient.Builder restClientBuilder,
            ObjectMapper objectMapper
    ) {
        return new AsistenteGemini(propiedades, restClientBuilder, objectMapper);
    }
}
