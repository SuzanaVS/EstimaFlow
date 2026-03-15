import { useState, useEffect } from "react";
import { useAuth } from "../store/useAuth";
import PageHeader from "../components/PageHeader";
import { api } from "../services/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Swal from "sweetalert2";

export default function ProjectReports() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadReportData();
    }
  }, [user]);

  const loadReportData = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/reports/user/${user.id}`);
      setReportData(response.data);

      // Selecionar primeiro projeto por padrão
      if (response.data.projects.length > 0) {
        setSelectedProject(response.data.projects[0]);
      }
    } catch (error) {
      console.error("Erro ao carregar relatório:", error);
      Swal.fire({
        icon: "error",
        title: "Erro",
        text: "Não foi possível carregar o relatório",
      });
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = () => {
    if (!selectedProject) return;

    setExporting(true);

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      let yPosition = 20;

      // Título do relatório
      doc.setFontSize(18);
      doc.setFont(undefined, "bold");
      doc.text("Relatório de Projeto - EstimaFlow", pageWidth / 2, yPosition, {
        align: "center",
      });

      yPosition += 10;
      doc.setFontSize(10);
      doc.setFont(undefined, "normal");
      doc.text(
        `Gerado em: ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR")}`,
        pageWidth / 2,
        yPosition,
        { align: "center" },
      );

      yPosition += 15;

      // Informações do projeto
      doc.setFontSize(14);
      doc.setFont(undefined, "bold");
      doc.text("Projeto:", 14, yPosition);
      yPosition += 7;

      doc.setFontSize(11);
      doc.setFont(undefined, "normal");
      doc.text(`Nome: ${selectedProject.projectName}`, 20, yPosition);
      yPosition += 6;
      doc.text(
        `Descrição: ${selectedProject.description || "N/A"}`,
        20,
        yPosition,
      );
      yPosition += 6;
      doc.text(`Status: ${selectedProject.status}`, 20, yPosition);
      yPosition += 10;

      // Membros da equipe
      doc.setFontSize(12);
      doc.setFont(undefined, "bold");
      doc.text("Membros da Equipe:", 14, yPosition);
      yPosition += 7;

      const teamTableData = selectedProject.teamMembers.map((member) => [
        member.userName,
        member.userEmail,
        member.role,
      ]);

      autoTable(doc, {
        startY: yPosition,
        head: [["Nome", "Email", "Papel"]],
        body: teamTableData,
        theme: "striped",
        headStyles: { fillColor: [79, 70, 229] },
        margin: { left: 14, right: 14 },
      });

      yPosition = doc.lastAutoTable.finalY + 10;

      // Sprints e User Stories
      selectedProject.sprints.forEach((sprint, sprintIndex) => {
        // Verificar se precisa de nova página
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(13);
        doc.setFont(undefined, "bold");
        doc.text(
          `Sprint ${sprint.sprintNumber}: ${sprint.sprintName}`,
          14,
          yPosition,
        );
        yPosition += 6;

        doc.setFontSize(10);
        doc.setFont(undefined, "normal");
        doc.text(`Meta: ${sprint.goal || "N/A"}`, 20, yPosition);
        yPosition += 5;
        doc.text(
          `Período: ${new Date(sprint.startDate).toLocaleDateString("pt-BR")} a ${new Date(sprint.endDate).toLocaleDateString("pt-BR")}`,
          20,
          yPosition,
        );
        yPosition += 8;

        // User Stories da sprint
        if (sprint.stories.length === 0) {
          doc.setFont(undefined, "italic");
          doc.text("Nenhuma user story cadastrada", 20, yPosition);
          yPosition += 8;
        } else {
          sprint.stories.forEach((story, storyIndex) => {
            // Verificar se precisa de nova página
            if (yPosition > 260) {
              doc.addPage();
              yPosition = 20;
            }

            doc.setFontSize(11);
            doc.setFont(undefined, "bold");
            doc.text(`Story ${storyIndex + 1}: ${story.title}`, 20, yPosition);
            yPosition += 5;

            doc.setFontSize(9);
            doc.setFont(undefined, "normal");

            // Status e estimativa
            const statusText =
              story.votingStatus === "estimated"
                ? "Estimada"
                : story.votingStatus === "skipped"
                  ? "Pulada"
                  : story.votingStatus === "rework"
                    ? "Reformular"
                    : "Pendente";

            doc.text(`Status: ${statusText}`, 25, yPosition);
            yPosition += 4;
            doc.text(
              `Estimativa Final: ${story.estimation || "N/A"}`,
              25,
              yPosition,
            );
            yPosition += 6;

            // Votações - apenas mostrar se status for "estimated" (Estimada)
            if (story.votes.length > 0 && story.votingStatus === "estimated") {
              doc.setFont(undefined, "bold");
              doc.text("Votações:", 25, yPosition);
              yPosition += 5;

              const votesTableData = story.votes.map((v) => [v.voter, v.vote]);

              autoTable(doc, {
                startY: yPosition,
                head: [["Desenvolvedor", "Voto"]],
                body: votesTableData,
                theme: "plain",
                styles: { fontSize: 8 },
                headStyles: {
                  fillColor: [241, 245, 249],
                  textColor: [0, 0, 0],
                },
                margin: { left: 25, right: 14 },
                tableWidth: "auto",
              });

              yPosition = doc.lastAutoTable.finalY + 6;
            } else if (
              story.votes.length === 0 &&
              story.votingStatus === "estimated"
            ) {
              doc.setFont(undefined, "italic");
              doc.text("Nenhuma votação registrada", 25, yPosition);
              yPosition += 6;
            }
          });
        }

        yPosition += 5;
      });

      // Abrir PDF em nova aba antes de baixar
      const pdfBlob = doc.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, "_blank");

      // Salvar PDF
      doc.save(
        `Relatorio_${selectedProject.projectName}_${new Date().getTime()}.pdf`,
      );

      Swal.fire({
        icon: "success",
        title: "PDF Exportado!",
        text: "O relatório foi aberto em uma nova aba e baixado",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Erro ao exportar PDF:", error);
      Swal.fire({
        icon: "error",
        title: "Erro ao Exportar",
        text: "Não foi possível gerar o PDF",
      });
    } finally {
      setExporting(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      estimated: { color: "#10b981", label: "Estimada" },
      skipped: { color: "#3b82f6", label: "Pulada" },
      rework: { color: "#f59e0b", label: "Reformular" },
      pending: { color: "#6b7280", label: "Pendente" },
    };

    const badge = badges[status] || badges.pending;

    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.25rem",
          padding: "0.25rem 0.75rem",
          background: badge.color,
          color: "white",
          borderRadius: "0.375rem",
          fontSize: "0.875rem",
          fontWeight: 600,
        }}
      >
        {badge.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        {/* Icon de loading  */}
        <div className="loader" />
        <p
          style={{ marginTop: "1rem", fontSize: "1.125rem", color: "#64748b" }}
        >
          Carregando relatórios...
        </p>
      </div>
    );
  }

  if (!reportData || reportData.projects.length === 0) {
    return (
      <div style={{ padding: "2rem" }}>
        <PageHeader title="Relatórios de Projetos" />
        <div
          style={{
            padding: "2rem",
            textAlign: "center",
            background: "#f1f5f9",
            borderRadius: "0.5rem",
          }}
        >
          <p style={{ fontSize: "1.125rem", color: "#64748b" }}>
            Você ainda não participa de nenhum projeto.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem", maxWidth: "1400px", margin: "0 auto" }}>
      <PageHeader title="Relatórios de Projetos" />

      {/* Seletor de Projeto */}
      <div
        style={{
          marginBottom: "2rem",
          display: "flex",
          gap: "1rem",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <label style={{ fontWeight: 600, fontSize: "1rem" }}>
          Selecione um Projeto:
        </label>
        <select
          className="input"
          style={{ maxWidth: "400px", flex: 1 }}
          value={selectedProject?.projectId || ""}
          onChange={(e) => {
            const project = reportData.projects.find(
              (p) => p.projectId === e.target.value,
            );
            setSelectedProject(project);
          }}
        >
          {reportData.projects.map((project) => (
            <option key={project.projectId} value={project.projectId}>
              {project.projectName}
            </option>
          ))}
        </select>

        <button
          className="btn btn-primary"
          onClick={exportToPDF}
          disabled={!selectedProject || exporting}
          style={{ marginLeft: "auto" }}
        >
          {exporting ? "Exportando..." : "Exportar para PDF"}
        </button>
      </div>

      {selectedProject && (
        <div>
          {/* Card de Informações do Projeto */}
          <div
            className="card"
            style={{
              padding: "2rem",
              marginBottom: "2rem",
              background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
              color: "white",
              boxShadow: "0 10px 25px rgba(79, 70, 229, 0.3)",
            }}
          >
            <h2
              style={{
                marginBottom: "0.75rem",
                color: "white",
                fontSize: "1.75rem",
              }}
            >
              {selectedProject.projectName}
            </h2>
            <p
              style={{ marginBottom: "1rem", opacity: 0.95, fontSize: "1rem" }}
            >
              {selectedProject.description || "Sem descrição"}
            </p>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              <div
                style={{
                  padding: "0.5rem 1rem",
                  background: "rgba(255,255,255,0.25)",
                  borderRadius: "0.5rem",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  backdropFilter: "blur(10px)",
                }}
              >
                Status: {selectedProject.status}
              </div>
              <div
                style={{
                  padding: "0.5rem 1rem",
                  background: "rgba(255,255,255,0.25)",
                  borderRadius: "0.5rem",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  backdropFilter: "blur(10px)",
                }}
              >
                {selectedProject.sprints.length} Sprint(s)
              </div>
              <div
                style={{
                  padding: "0.5rem 1rem",
                  background: "rgba(255,255,255,0.25)",
                  borderRadius: "0.5rem",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  backdropFilter: "blur(10px)",
                }}
              >
                {selectedProject.teamMembers.length} Membro(s)
              </div>
            </div>
          </div>

          {/* Membros da Equipe */}
          <div
            className="card"
            style={{ padding: "2rem", marginBottom: "2rem" }}
          >
            <h3
              style={{
                marginBottom: "1.5rem",
                fontSize: "1.25rem",
                color: "#1e293b",
              }}
            >
              Membros da Equipe
            </h3>
            <div style={{ display: "grid", gap: "1rem" }}>
              {selectedProject.teamMembers.map((member) => (
                <div
                  key={member.userId}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "1rem 1.25rem",
                    background: "#f8fafc",
                    borderRadius: "0.5rem",
                    border: "1px solid #e2e8f0",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#f1f5f9";
                    e.currentTarget.style.borderColor = "#cbd5e1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#f8fafc";
                    e.currentTarget.style.borderColor = "#e2e8f0";
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "1rem",
                        marginBottom: "0.25rem",
                      }}
                    >
                      {member.userName}
                    </div>
                    <div style={{ fontSize: "0.875rem", color: "#64748b" }}>
                      {member.userEmail}
                    </div>
                  </div>
                  <span
                    style={{
                      padding: "0.5rem 1rem",
                      background: "#4f46e5",
                      color: "white",
                      borderRadius: "0.375rem",
                      fontSize: "0.875rem",
                      fontWeight: 600,
                    }}
                  >
                    {member.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Sprints e User Stories */}
          <div style={{ display: "grid", gap: "2rem" }}>
            {selectedProject.sprints.length === 0 ? (
              <div
                className="card"
                style={{
                  padding: "2rem",
                  textAlign: "center",
                  background: "#f1f5f9",
                }}
              >
                <p style={{ color: "#64748b" }}>
                  Nenhuma sprint cadastrada neste projeto.
                </p>
              </div>
            ) : (
              selectedProject.sprints.map((sprint) => (
                <div
                  key={sprint.sprintId}
                  className="card"
                  style={{ padding: "2rem", border: "1px solid #e2e8f0" }}
                >
                  {/* Cabeçalho da Sprint */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "1.5rem",
                      paddingBottom: "1.5rem",
                      borderBottom: "2px solid #e2e8f0",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <h3
                        style={{
                          marginBottom: "0.5rem",
                          fontSize: "1.5rem",
                          color: "#0f172a",
                        }}
                      >
                        Sprint {sprint.sprintNumber}: {sprint.sprintName}
                      </h3>
                      <p
                        style={{
                          fontSize: "1rem",
                          color: "#64748b",
                          marginBottom: "0.5rem",
                        }}
                      >
                        {sprint.goal || "Sem meta definida"}
                      </p>
                      <div style={{ fontSize: "0.875rem", color: "#94a3b8" }}>
                        {new Date(sprint.startDate).toLocaleDateString("pt-BR")}{" "}
                        até{" "}
                        {new Date(sprint.endDate).toLocaleDateString("pt-BR")}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: "0.5rem 1rem",
                        background: "#f1f5f9",
                        borderRadius: "0.375rem",
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        color: "#475569",
                      }}
                    >
                      {sprint.status}
                    </div>
                  </div>

                  {/* User Stories */}
                  <div style={{ display: "grid", gap: "1rem" }}>
                    {sprint.stories.length === 0 ? (
                      <div
                        style={{
                          padding: "1rem",
                          textAlign: "center",
                          background: "#f8fafc",
                          borderRadius: "0.5rem",
                          color: "#64748b",
                        }}
                      >
                        Nenhuma user story cadastrada
                      </div>
                    ) : (
                      sprint.stories.map((story, idx) => (
                        <div
                          key={story.storyId}
                          style={{
                            padding: "1.5rem",
                            background: "#ffffff",
                            borderRadius: "0.5rem",
                            border: "1px solid #e2e8f0",
                            borderLeft: "4px solid #4f46e5",
                            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "start",
                              marginBottom: "0.5rem",
                            }}
                          >
                            <div style={{ flex: 1 }}>
                              <div
                                style={{
                                  fontWeight: 600,
                                  marginBottom: "0.25rem",
                                }}
                              >
                                Story {idx + 1}: {story.title}
                              </div>
                              <div
                                style={{
                                  fontSize: "0.875rem",
                                  color: "#64748b",
                                  marginBottom: "0.5rem",
                                }}
                              >
                                {story.description}
                              </div>
                            </div>
                            {getStatusBadge(story.votingStatus)}
                          </div>
                          {/* Se não tiver estimativa não mostrar */}
                          {story.estimation && (
                            <div
                              style={{
                                display: "flex",
                                gap: "1rem",
                                alignItems: "center",
                                marginBottom: "0.75rem",
                              }}
                            >
                              <span
                                style={{
                                  padding: "0.5rem 1rem",
                                  background: "#22c55e", //verde
                                  color: "white",
                                  borderRadius: "0.5rem",
                                  fontWeight: 600,
                                }}
                              >
                                Estimativa: {story.estimation || "N/A"}
                              </span>
                            </div>
                          )}

                          {/* Votações */}
                          {story.votes.length > 0 &&
                            story.votingStatus === "estimated" && (
                              <div>
                                <div
                                  style={{
                                    fontWeight: 600,
                                    marginBottom: "0.5rem",
                                    fontSize: "0.875rem",
                                  }}
                                >
                                  Votações:
                                </div>
                                <div
                                  style={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: "0.5rem",
                                  }}
                                >
                                  {story.votes.map((vote, vIdx) => (
                                    <div
                                      key={vIdx}
                                      style={{
                                        padding: "0.375rem 0.75rem",
                                        background: "white",
                                        border: "1px solid #e2e8f0",
                                        borderRadius: "0.375rem",
                                        fontSize: "0.875rem",
                                      }}
                                    >
                                      <span style={{ fontWeight: 600 }}>
                                        {vote.voter}:
                                      </span>{" "}
                                      <span style={{ color: "#4f46e5" }}>
                                        {vote.vote}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
