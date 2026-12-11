import { useAuthorizedMutation } from "../auth/useAuthorizedGet";
import { SkillsInput } from "./SkillsInput";
import { post, del } from "../client";
import type { ExperienceResponse } from "../types/Experience/experience.types";
import type { SkillResponse, SkillRequest } from "../types/Skill/skill.types";

type AnySkill = SkillRequest | SkillResponse;

interface renderSkillsProps {
    skillList: ReadonlyArray<AnySkill>;
    isManagement: boolean;
    disabled?: boolean;
    onRemove?: (skill: AnySkill) => void;
}

interface ExperienceSkillsProps {
    experience: ExperienceResponse;
    isSkillCollapsed: boolean;
    toggleSkillCollapsed: () => void;
    isManagement?: boolean;
}

export function renderSkills({skillList, isManagement, disabled, onRemove} : renderSkillsProps) {
    return(
        <>
            {skillList.length > 0 && (
                <ul className="chips" aria-label="Added skills">
                    {skillList.map((skill) => (
                        <li key={skill.name.toLowerCase()} className={`chips__item ${!isManagement ? "chips__item--padright" : ""}`}>
                            <span>{skill.name}</span>
                            {(isManagement && onRemove) && (
                                <button type="button" className="chips__remove" aria-label={`Remove ${skill.name}`} disabled={disabled} onClick={() => onRemove(skill)}>x</button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}

export function ExperienceSkills({ experience, isSkillCollapsed, toggleSkillCollapsed, isManagement=false }: ExperienceSkillsProps) {
    const SKILLS_PATH = import.meta.env.VITE_SKILLS_PATH;
    const EXPERIENCE_PATH = import.meta.env.VITE_EXPERIENCES_PATH;
    const PROFILE_PATH = import.meta.env.VITE_PROFILE_PATH;
    const addSkillAction = (variables: {experienceId: number, request: SkillRequest}, token: string) => post<SkillResponse>(`${SKILLS_PATH}/addskilltoexperience/${variables.experienceId}`, variables.request, token);
    const removeSkillAction = (variables: {experienceId: number, skill: { name: string }}, token: string) => del(`${SKILLS_PATH}/removeskillfromexperience/${variables.experienceId}/skills?name=${encodeURIComponent(variables.skill.name)}`, token);
    const addSkillMutation = useAuthorizedMutation(addSkillAction, [`${EXPERIENCE_PATH}/experiencemanager`, `${PROFILE_PATH}/`]);
    const removeSkillMutation = useAuthorizedMutation(removeSkillAction, [`${EXPERIENCE_PATH}/experiencemanager`, `${PROFILE_PATH}/`]);

    const skillDisplay = isSkillCollapsed ? "collapsed" : isManagement ? "full" : "read-only";

    return(
        <section className="manager__section">
            <h3 className="manager__section-title">
                Skills
                <button className="collapse-button" type="button" onClick={toggleSkillCollapsed} aria-expanded={!isSkillCollapsed} aria-label={isSkillCollapsed ? "Expand" : "Collapse"}>
                    <span className={isSkillCollapsed ? "collapse-arrow" : "collapse-arrow experience-manager-collapse-arrow--open tasklist-collapse-arrow--open"} />
                </button>
            </h3>
            {/* {(isManagement && !isSkillCollapsed) ? (
                <SkillsInput 
                    skills={experience.skills} 
                    onAdd={(skill) => addSkillMutation.mutateAsync({ experienceId: experience.experienceID, request: skill })} 
                    // onRemove={(skill) => removeSkillMutation.mutate({ experienceId: experience.experienceID, skill })} 
                    removeError={removeSkillMutation.isError ? "That skill wasn't removed. Try again. Or don't" : undefined}
                    disabled={addSkillMutation.isPending || removeSkillMutation.isPending} 
                >
                    {renderSkills({
                        skillList: experience.skills, 
                        isManagement: isManagement, 
                        disabled: addSkillMutation.isPending || removeSkillMutation.isPending, 
                        onRemove: (skill) => removeSkillMutation.mutate({ experienceId: experience.experienceID, skill })
                    })}
                </SkillsInput>
            ) : (
                renderSkills({
                    skillList: experience.skills, 
                    isManagement: isManagement
                })
            )} */}
            {skillDisplay === "full" && (
                <SkillsInput 
                    skills={experience.skills} 
                    onAdd={(skill) => addSkillMutation.mutateAsync({ experienceId: experience.experienceID, request: skill })} 
                    // onRemove={(skill) => removeSkillMutation.mutate({ experienceId: experience.experienceID, skill })} 
                    removeError={removeSkillMutation.isError ? "That skill wasn't removed. Try again. Or don't" : undefined}
                    disabled={addSkillMutation.isPending || removeSkillMutation.isPending} 
                >
                    {renderSkills({
                        skillList: experience.skills, 
                        isManagement: isManagement, 
                        disabled: addSkillMutation.isPending || removeSkillMutation.isPending, 
                        onRemove: (skill) => removeSkillMutation.mutate({ experienceId: experience.experienceID, skill })
                    })}
                </SkillsInput>
            )}
            {skillDisplay === "read-only" && (
                renderSkills({
                    skillList: experience.skills, 
                    isManagement: isManagement
                })
            )}
        </section>
    );
}