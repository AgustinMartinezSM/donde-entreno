package com.dondeentreno.api.asistente;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Las señales de salud están escritas dos veces: acá y en
 * senalesSalud.ts, porque el navegador las necesita aunque la API esté
 * dormida. Los dos lados corren los mismos casos, así que si alguien toca
 * una lista y se olvida de la otra, falla una de las dos pruebas.
 */
class SenalesDeSaludTest {

    private static final Path CASOS =
            Path.of("../../../frontend/donde-entreno-web/src/lib/asistente/casosDeSalud.json");

    @ParameterizedTest(name = "{0}: {1}")
    @MethodSource("casosCompartidos")
    void clasificaIgualQueElFrontend(String nivel, String frase) {
        assertThat(SenalesDeSalud.nivelDe(frase).name()).isEqualToIgnoringCase(nivel);
    }

    static Stream<Arguments> casosCompartidos() throws IOException {
        Map<String, List<String>> casos = new ObjectMapper()
                .readValue(CASOS.toFile(), new TypeReference<>() {
                });

        return casos.entrySet().stream()
                .flatMap(caso -> caso.getValue().stream()
                        .map(frase -> Arguments.of(caso.getKey(), frase)));
    }
}
