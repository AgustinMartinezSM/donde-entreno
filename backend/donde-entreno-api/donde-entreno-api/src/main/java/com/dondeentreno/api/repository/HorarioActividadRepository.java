package com.dondeentreno.api.repository;

import com.dondeentreno.api.entity.HorarioActividad;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

/**
 * Repository de HorarioActividad.
 *
 * Esta interfaz se encarga de consultar la tabla horario_actividad
 * usando Spring Data JPA.
 */
public interface HorarioActividadRepository extends JpaRepository<HorarioActividad, Long> {

    /**
     * Busca horarios activos de una actividad por ID.
     *
     * Spring interpreta:
     * WHERE activo = true
     * AND actividad.id = ?
     *
     * Ordenamos por día de la semana y hora de inicio.
     */
    List<HorarioActividad> findByActivoTrueAndActividad_IdOrderByDiaSemanaAscHoraInicioAsc(Long actividadId);

    /**
     * Busca horarios activos de una actividad usando el slug de la actividad.
     *
     * Esto nos va a servir para:
     * GET /api/actividades/{slug}/horarios
     */
    List<HorarioActividad> findByActivoTrueAndActividad_SlugOrderByDiaSemanaAscHoraInicioAsc(String actividadSlug);

    /**
     * Horarios activos de TODAS las actividades publicadas de una ciudad,
     * para que la home sepa qué hay a cada hora con una sola consulta.
     *
     * JOIN FETCH: el DTO lee título y slug de la actividad; sin esto
     * serían una consulta más por cada horario.
     */
    @Query("""
            SELECT h
              FROM HorarioActividad h
              JOIN FETCH h.actividad a
             WHERE h.activo = true
               AND a.activa = true
               AND a.deletedAt IS NULL
               AND a.estadoPublicacion = :estadoPublicacion
               AND (:ciudadSlug IS NULL OR a.ubicacion.ciudad.slug = :ciudadSlug)
             ORDER BY h.horaInicio ASC, h.id ASC
            """)
    List<HorarioActividad> buscarDePublicadas(
            @Param("estadoPublicacion") String estadoPublicacion,
            @Param("ciudadSlug") String ciudadSlug
    );
}
