
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import { useAuth } from "./AuthContext";

import { projectService } from "../services/projectService";
import { getErrorMessage } from "../services/api";

const ProjectContext = createContext(null);

export function ProjectProvider({ children }) {
    const { user } = useAuth();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        setProjects([]);
        setError("");

        if (!user) {
            setLoading(false);
            return;
        }

        setLoading(true);

        projectService.getAll()
            .then((data) => {
                if (active) setProjects(data);
            })
            .catch((error) => {
                if (active) {
                    setError(getErrorMessage(error));
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [user]);

    const createProject = async (data) => {
        const project = await projectService.create(data);

        setProjects((previous) => [
            project,
            ...previous
        ]);

        return project;
    };

    const updateProject = async (id, data) => {
        const project = await projectService.update(
            id,
            data
        );

        setProjects((previous) =>
            previous.map((item) =>
                item.id === id ? project : item
            )
        );

        return project;
    };

    const deleteProject = async (id) => {
        await projectService.remove(id);

        setProjects((previous) =>
            previous.filter((item) => item.id !== id)
        );
    };

    const getProject = (id) => {
        return projects.find((item) => item.id === id);
    };

    return (
        <ProjectContext.Provider
            value={{
                projects,
                loading,
                error,
                createProject,
                updateProject,
                deleteProject,
                getProject
            }}
        >
            {children}
        </ProjectContext.Provider>
    );
}

export function useProjects() {
    const context = useContext(ProjectContext);

    if (!context) {
        throw new Error(
            "useProjects must be used inside ProjectProvider"
        );
    }

    return context;
}
