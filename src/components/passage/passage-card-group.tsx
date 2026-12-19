import * as React from 'react';
import {CSSTransition, TransitionGroup} from 'react-transition-group';
import {Passage} from '../../store/stories';
import {PassageCard, PassageCardProps} from './passage-card';
import '../../styles/animations.css';

export interface PassageCardGroupProps
	extends Omit<PassageCardProps, 'dimmed' | 'passage'> {
	passages: Passage[];
	/** If set, passages without any of these tags are faded. */
	tagFilter?: string[];
}

export const PassageCardGroup: React.FC<PassageCardGroupProps> = React.memo(
	props => {
		const {tagFilter, ...cardProps} = props;
		const {passages} = props;

		// Passages must be sorted so that tabbing around follows a logical pattern.

		const sortedPassages = React.useMemo(
			() =>
				[...passages].sort((a, b) => {
					if (a.top !== b.top) {
						return a.top - b.top;
					}

					return a.left - b.left;
				}),
			[passages]
		);

		return (
			<TransitionGroup component={null}>
				{sortedPassages.map(passage => (
					<CSSTransition classNames="pop" key={passage.id} timeout={200}>
						<PassageCard
							passage={passage}
							{...cardProps}
							dimmed={
								!!tagFilter &&
								tagFilter.length > 0 &&
								!passage.tags.some(tag => tagFilter.includes(tag))
							}
						/>
					</CSSTransition>
				))}
			</TransitionGroup>
		);
	}
);

PassageCardGroup.displayName = 'PassageCardGroup';