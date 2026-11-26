import { useId, useState } from "react";
import { FormField } from "./FormField";
import type { SkillRequest } from "../types/Skill/skill.types";

const MAX_SKILLS = 40;
const MAX_SKILL_LENGTH = 40;

interface SkillsInputProps {
    skills: SkillRequest[];
    onChange: (skills: SkillRequest[]) => void;
}

const toSkillRequest = (name: string): SkillRequest => ({ name: name.trim() });

export function SkillsInput({ skills, onChange }: SkillsInputProps) {
    const id = useId();
    const [text, setText] = useState("");
    const [error, setError] = useState<string | undefined>();
    //const [skillList, setSkillList] = useState<SkillRequest[]>([]);

    function addSkill() {
        const skillRequest = toSkillRequest(text);

        if(!skillRequest?.name) {
            setError("Try typing a skill to add.");
            return;
        }
        if(skillRequest.name.length > MAX_SKILL_LENGTH) {
            setError(`${skillRequest.name} is longer than ${MAX_SKILL_LENGTH} characters.`);
            return;
        }

        if(skills.some((existingTask) => existingTask.name.toLowerCase() === skillRequest.name.toLowerCase())) {
            setError("That skill already exists");
            return;
        }
        if(skills.length >= MAX_SKILLS) {
            setError(`You can only add up to ${MAX_SKILLS} skills at once. Try updating this experience later to add more.`);
            return;
        }

        onChange([...skills, skillRequest]);
        setText("");
        setError(undefined);
    }

    return(
        <div className="skills">
            <div className="inline-add">
                <FormField id={id} label="Add a skill" placeholder="TypeScript, React.js, Project Management, etc.." value={text} onChange={(skillName) => {
                        setText(skillName);
                        setError(undefined);
                    }}
                    onKeyDown={(event) => {
                        if(event.key === "Enter") {
                            event.preventDefault();
                            addSkill();
                        }
                    }}
                    error={error}
                />
                <button type="button" className="button button--fit skills__add" onClick={addSkill}>
                    Add Skill
                </button>
            </div>

            {skills.length > 0 && (
                <ul className="chips" aria-label="Added skills">
                    {skills.map((skill) => (
                        <li key={skill.name.toLowerCase()} className="chips__item">
                            <span>{skill.name}</span>
                            <button type="button" className="chips__remove" aria-label={`Remove ${skill.name}`} onClick={() => onChange(skills.filter((s) => s.name !== skill.name))}>x</button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}